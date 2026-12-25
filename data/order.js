// نموذج الطلب وحساب المجموع لمتجر قمة التسوق - Anderson Logistique
export async function loadShippingData(url = "./data/order-shipping.json") {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("تعذر تحميل بيانات التوصيل");
  return res.json();
}

export function calculateOrderTotal(wilayasMap, order) {
  const code = String(order.wilaya_code || "").padStart(2, "0");
  const entry = wilayasMap?.[code];
  const productPrice = Number(order.product_price);
  const safeProductPrice = Number.isFinite(productPrice) ? productPrice : 0;

  if (!entry || entry.desk === null || entry.home === null) {
    return {
      available: false,
      wilayaName: entry?.name || `ولاية ${code}`,
      productPrice: safeProductPrice,
      shippingPrice: null,
      totalPrice: null,
      shippingLabel: "يُحدّد عند التأكيد",
      totalLabel: "يُحدّد عند التأكيد",
    };
  }

  const shippingPrice = order.delivery_type === "home" ? entry.home : entry.desk;
  const totalPrice = safeProductPrice + shippingPrice;

  return {
    available: true,
    wilayaName: entry.name,
    productPrice: safeProductPrice,
    shippingPrice,
    totalPrice,
    shippingLabel: `${shippingPrice} دج`,
    totalLabel: `${totalPrice} دج`,
  };
}

export function buildOrderPayload(wilayasMap, formValues) {
  const calc = calculateOrderTotal(wilayasMap, formValues);
  return {
    full_name: (formValues.full_name || "").trim(),
    phone: (formValues.phone || "").trim(),
    wilaya_code: String(formValues.wilaya_code || "").padStart(2, "0"),
    wilaya_name: calc.wilayaName,
    commune: (formValues.commune || "").trim(),
    product_price: calc.productPrice,
    delivery_type: formValues.delivery_type === "home" ? "home" : "desk",
    delivery_label: formValues.delivery_type === "home" ? "إلى المنزل" : "إلى المكتب",
    shipping_price: calc.shippingPrice,
    total_price: calc.totalPrice,
    shipping_available: calc.available,
  };
}
