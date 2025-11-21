import Vue from 'vue';
import VueRouter from 'vue-router';
import MainPage from '@/pages/MainPage/MainPage.vue';
import ReusePage from '@/pages/ReusePage/ReusePage.vue';

Vue.use(VueRouter);

const router = new VueRouter({
  mode: 'history',
  base: import.meta.env.BASE_URL,
  routes: [
    {
      path: '/',
      component: MainPage
    },
    {
      path: '/techcrunch',
      component: ReusePage
    }
  ]
});

const originalPush = VueRouter.prototype.push;
VueRouter.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => {
    if (err.name !== 'NavigationDuplicated') {
      throw err;
    }
  });
};

export default router;
