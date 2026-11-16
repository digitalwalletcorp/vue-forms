import { createApp } from 'vue';
import { createI18n } from 'vue-i18n';
import '@digitalwalletcorp/vue-svg-icons/style.css';
import { VueForms } from '@/helpers/vue-forms-options';
import { messages } from './messages';
import Catalog from './catalog.vue';

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages
});

const app = createApp(Catalog).use(i18n);
app.use(VueForms);
app.mount('#app');
