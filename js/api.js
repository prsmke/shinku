// Every request to the database goes through here. See supabase/schema.sql for the functions.
import { configured, supabase } from "./supabase.js";
import { siteBase } from "./lib/links.js";

export const NOT_CONNECTED = "Supabase is not connected yet. Follow the setup steps in README.md.";
const CONFIRMATION_ON = "Sign-up is not finished: \"Confirm email\" is still on in Supabase. The shop owner needs to turn it off (README.md, step 2).";

async function rpc(name, args) {
  if (!configured) throw new Error(NOT_CONNECTED);
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message);
  return data;
}

async function paymongo(body) {
  if (!configured) throw new Error(NOT_CONNECTED);
  const { data, error } = await supabase.functions.invoke("paymongo", { body });
  if (error || data?.error) throw new Error(data?.error ?? "We could not reach the payment service. Please try again.");
  return data;
}

export const api = {
  shop: () => rpc("shop_info"),
  publicPage: (slug) => rpc("public_page", { p_slug: slug }),
  tapCard: (code) => rpc("tap_card", { p_code: code }),
  openPage: (slug) => rpc("open_page", { p_slug: slug }),

  me: () => rpc("me"),
  myPages: () => rpc("my_pages"),
  myPage: (id) => rpc("my_page", { p_id: id }),
  createPage: (data) => rpc("create_page", { p_data: data }),
  savePage: (id, slug, data) => rpc("save_page", { p_id: id, p_slug: slug, p_data: data }),
  myCards: () => rpc("my_cards"),
  toggleCard: (id) => rpc("toggle_card", { p_id: id }),

  placeOrder: (pageId, design, delivery) => rpc("place_order", { p_page_id: pageId, p_design: design, p_delivery: delivery }),
  myOrders: () => rpc("my_orders"),
  order: (id) => rpc("order_detail", { p_id: id }),
  simulatePayment: (id) => rpc("simulate_payment", { p_id: id }),
  submitReference: (id, ref) => rpc("submit_reference", { p_id: id, p_ref: ref }),
  cancelOrder: (id) => rpc("cancel_order", { p_id: id }),
  payOnline: (orderId) => paymongo({ action: "checkout", orderId, site: siteBase() }),
  checkPayment: (orderId) => paymongo({ action: "check", orderId }),

  adminOrders: () => rpc("admin_orders"),
  reviewPayment: (id, accept) => rpc("review_payment", { p_id: id, p_accept: accept }),
  updateOrder: (id, status, tracking) => rpc("update_order", { p_id: id, p_status: status, p_tracking: tracking }),
  adminSettings: () => rpc("admin_settings"),
  saveShop: (settings) => rpc("save_shop", { p: settings }),
  saveRates: (rates) => rpc("save_rates", { p: rates }),
  adminUsers: () => rpc("admin_users"),
  adminUser: (id) => rpc("admin_user", { p_id: id }),
  renameUser: (id, name) => rpc("admin_rename_user", { p_id: id, p_name: name }),
  setUserAdmin: (id, admin) => rpc("admin_set_admin", { p_id: id, p_admin: admin }),
  setUserBlocked: (id, blocked) => rpc("admin_set_blocked", { p_id: id, p_blocked: blocked }),
  deleteUser: (id, email) => rpc("admin_delete_user", { p_id: id, p_email: email }),
  setUserPassword: (id, password) => rpc("admin_set_password", { p_id: id, p_password: password }),

  async signUp(name, email, password) {
    if (!configured) throw new Error(NOT_CONNECTED);
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
    if (error) throw new Error(error.message);
    // Shinku sends no confirmation email. No session means Supabase is still set to ask for one.
    if (!data.session) throw new Error(CONFIRMATION_ON);
  },
  async signIn(email, password) {
    if (!configured) throw new Error(NOT_CONNECTED);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error?.message === "Email not confirmed") throw new Error("This account was made while email confirmation was on. The shop owner can approve it with supabase/confirm-accounts.sql.");
    if (error) throw new Error(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
  },
  signOut: () => supabase?.auth.signOut(),
};
