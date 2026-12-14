import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';

const SRC = fileURLToPath(new URL('./src', import.meta.url));

/**
 * package.json の exports で公開している入口。
 * コンポーネントは index から named export し、利用側のバンドラのツリーシェイクで未使用分が落ちる
 */
const entries: Record<string, string> = {
  index: 'src/index.ts',
  nuxt: 'src/nuxt.ts',
  register: 'src/register.ts'
};

/**
 * 型定義が vue-tsc の内部の型(__VLS_Xxx)を未定義のまま参照していないことを確かめる。
 * 参照が残った型定義は、利用側の vue-tsc のバージョンによって型を解決できなくなる
 */
const assertSelfContainedDeclarations = () => {
  for (const fileName of readdirSync('lib', { recursive: true }).filter((name) => String(name).endsWith('.d.ts'))) {
    const filePath = join('lib', String(fileName));
    const source = readFileSync(filePath, 'utf8');
    const unresolved = new Set<string>();
    for (const [, name] of source.matchAll(/\b(__VLS_\w+)</g)) {
      if (!new RegExp(`\\btype ${name}\\b`).test(source)) {
        unresolved.add(name);
      }
    }
    if (0 < unresolved.size) {
      throw new Error(`${filePath}: unresolved vue-tsc helper types (${[...unresolved].join(', ')}). Run vue-tsc before vite build.`);
    }
  }
};

/**
 * .d.cts から参照する相対パスにする。
 * ディレクトリへの参照は、その中の index を指すようにする。同名のファイルがあれば、TypeScript と同じくファイルを優先する
 */
const toCjsSpecifier = (filePath: string, specifier: string): string => {
  const target = join(dirname(filePath), specifier);
  if (!existsSync(`${target}.d.ts`) && existsSync(join(target, 'index.d.ts'))) {
    return `${specifier}/index.cjs`;
  }
  return `${specifier}.cjs`;
};

/**
 * ESM/CJS両対応にする設定
 */
const writeCjsDeclarations = () => {
  for (const fileName of readdirSync('lib', { recursive: true }).filter((name) => String(name).endsWith('.d.ts'))) {
    const filePath = join('lib', String(fileName));
    const source = readFileSync(filePath, 'utf8');
    const output = source.replace(/(['"])(\.\.?\/[^'"]+)\1/g, (_, quote: string, specifier: string) => `${quote}${toCjsSpecifier(filePath, specifier)}${quote}`);
    writeFileSync(filePath.replace(/\.d\.ts$/, '.d.cts'), output);
  }
};

/**
 * グローバル型定義をlibに出力する。
 * src/types/からlib/直下へ置き場所が変わるため、相対参照を付け替える
 */
const copyStaticFiles = {
  name: 'copy-static-files',
  writeBundle() {
    const source = readFileSync('src/types/global.d.ts', 'utf8');
    const output = source.replace(`import('../components')`, `import('./components')`);
    // 付け替え漏れは利用側で型が壊れるだけで気づきにくいため、ビルドを止める
    if (output === source) {
      throw new Error(`src/types/global.d.ts: import('../components') not found`);
    }
    writeFileSync('lib/global.d.ts', output);
  }
};

export default defineConfig({
  // tsconfigのpathsはビルドに効かないため、同じ対応をここでも与える
  resolve: {
    alias: { '@': SRC }
  },
  plugins: [
    vue(),
    // 型定義は`.vue`から起こす。`defineProps<Props>()`のリテラル型とJSDocを保つため
    dts({
      include: ['src'],
      outDirs: ['lib'],
      // 出力側は`.vue`を落とした名前なので、型定義のファイル名と参照も合わせる
      beforeWriteFile: (filePath, content) => ({
        filePath: filePath.replace(/\.vue\.d\.ts$/, '.d.ts'),
        content: content.replace(/(from\s+['"][^'"]+)\.vue(['"])/g, '$1$2')
      }),
      afterBuild: () => {
        assertSelfContainedDeclarations();
        writeCjsDeclarations();
      }
    }),
    copyStaticFiles
  ],
  build: {
    outDir: 'lib',
    // 出力する構文を固定する。バンドラの既定値に引きずられないように
    target: 'es2022',
    emptyOutDir: true,
    // SFCの<style>はlib/style.cssの1ファイルにまとめる。利用側が明示的に読み込む
    cssCodeSplit: false,
    lib: { entry: entries, cssFileName: 'style' },
    rollupOptions: {
      external: [
        'vue',
        '@nuxt/kit',
        // peerDependenciesのため利用側でインストールしたものを使う。
        // バンドルに含めると利用側と二重になり、i18nのインスタンスが共有されない
        /^@digitalwalletcorp\/vue-svg-icons(\/.*)?$/
      ],
      output: [
        { format: 'es', entryFileNames: '[name].js' },
        { format: 'cjs', entryFileNames: '[name].cjs', exports: 'named' }
      ]
    }
  }
});
