import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "loans",
      component: () => import("../modules/loans/pages/LoansPage.vue"),
    },
    {
      path: "/loans/:id",
      name: "statement",
      component: () => import("../modules/loans/pages/LoanStatementPage.vue"),
      props: true,
    },
  ],
});
