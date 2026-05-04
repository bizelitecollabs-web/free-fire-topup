const packs = [
  { id: "d100", name: "100 Diamonds", diamonds: 100, mrp: 80, price: 69, badge: "14% off", type: "instant" },
  { id: "d310", name: "310 Diamonds", diamonds: 310, mrp: 249, price: 199, badge: "20% off", type: "instant" },
  { id: "d520", name: "520 Diamonds", diamonds: 520, mrp: 399, price: 319, badge: "20% off", type: "instant" },
  { id: "d1060", name: "1,060 Diamonds", diamonds: 1060, mrp: 799, price: 649, badge: "19% off", type: "instant" },
  { id: "weekly", name: "Weekly Membership", diamonds: 450, mrp: 199, price: 159, badge: "20% off", type: "membership" },
  { id: "monthly", name: "Monthly Membership", diamonds: 2600, mrp: 799, price: 639, badge: "20% off", type: "membership" }
];

const merchant = {
  vpa: "7066730166@ptaxis",
  name: "DiamondDock"
};

const fixedRegion = "India";

let selectedPack = packs[1];
let currentUpiUrl = "#";

const packageGrid = document.querySelector("#packageGrid");
const playerUid = document.querySelector("#playerUid");
const region = document.querySelector("#region");
const summaryPack = document.querySelector("#summaryPack");
const summaryRate = document.querySelector("#summaryRate");
const summaryMrp = document.querySelector("#summaryMrp");
const summaryDiscount = document.querySelector("#summaryDiscount");
const summaryTotal = document.querySelector("#summaryTotal");
const payLabel = document.querySelector("#payLabel");
const payButton = document.querySelector("#payButton");
const formError = document.querySelector("#formError");
const orderBadge = document.querySelector("#orderBadge");
const paymentModal = document.querySelector("#paymentModal");
const modalCard = document.querySelector(".payment-modal");
const modalTitle = document.querySelector("#modalTitle");
const modalCopy = document.querySelector("#modalCopy");
const openUpiLink = document.querySelector("#openUpiLink");
const closeModal = document.querySelector("#closeModal");
const simulatePaid = document.querySelector("#simulatePaid");
const pendingPopup = document.querySelector("#pendingPopup");
const pendingText = document.querySelector("#pendingText");
const timelinePay = document.querySelector("#timelinePay");
const timelineVerify = document.querySelector("#timelineVerify");
const timelineDeliver = document.querySelector("#timelineDeliver");

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function renderPackages() {
  packageGrid.innerHTML = packs.map((pack) => `
    <button class="package-card ${pack.id === selectedPack.id ? "active" : ""}" type="button" data-pack="${pack.id}" aria-pressed="${pack.id === selectedPack.id}">
      <span class="package-top">
        <span class="gem-icon" aria-hidden="true"></span>
        <span class="discount-tag">${pack.badge}</span>
      </span>
      <span>
        <h3>${pack.name}</h3>
        <p>${pack.type === "membership" ? "Membership bonus included" : "Instant UID top-up"}</p>
      </span>
      <span class="package-price">
        <strong>${money(pack.price)}</strong>
        <s>${money(pack.mrp)}</s>
      </span>
    </button>
  `).join("");
}

function syncSummary() {
  const discount = selectedPack.mrp - selectedPack.price;
  summaryPack.textContent = selectedPack.name;
  summaryRate.textContent = `${selectedPack.diamonds.toLocaleString("en-IN")} diamonds credited to Indian Free Fire MAX UID`;
  summaryMrp.textContent = money(selectedPack.mrp);
  summaryDiscount.textContent = `-${money(discount)}`;
  summaryTotal.textContent = money(selectedPack.price);
  payLabel.textContent = `Pay ${money(selectedPack.price)} via UPI`;
}

function sanitizePlayerUid() {
  playerUid.value = playerUid.value.replace(/\D/g, "").slice(0, 12);
  formError.textContent = "";
}

function makeOrderId() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DD${stamp}${random}`;
}

function buildUpiUrl(orderId, uid) {
  const params = new URLSearchParams({
    pa: merchant.vpa,
    pn: merchant.name,
    am: selectedPack.price.toFixed(2),
    cu: "INR",
    tr: orderId,
    tn: `Free Fire MAX ${selectedPack.name} UID ${uid} ${orderId}`
  });

  return `upi://pay?${params.toString()}`;
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function resetTimeline() {
  orderBadge.textContent = "Draft";
  timelinePay.classList.remove("done");
  timelineVerify.classList.remove("done");
  timelineDeliver.classList.remove("done");
}

function openPaymentModal(orderId) {
  paymentModal.classList.add("show");
  paymentModal.setAttribute("aria-hidden", "false");
  modalCard.classList.remove("pending");
  modalTitle.textContent = "Waiting for UPI payment";
  modalCopy.textContent = `Order ${orderId} is ready. Your UPI app should open with ${money(selectedPack.price)} filled in.`;
  openUpiLink.href = currentUpiUrl;
  orderBadge.textContent = "Pending";
  timelinePay.classList.add("done");
}

function closePaymentModal() {
  paymentModal.classList.remove("show");
  paymentModal.setAttribute("aria-hidden", "true");
}

function showPendingSubmission(orderId) {
  modalCard.classList.add("pending");
  modalTitle.textContent = "Payment pending verification";
  modalCopy.textContent = "Order submitted. Your backend/admin panel should verify the UPI credit before delivery starts.";
  orderBadge.textContent = "Pending";
  timelineVerify.classList.remove("done");
  timelineDeliver.classList.remove("done");
  pendingText.textContent = `${selectedPack.name} order ${orderId} is waiting for manual approval.`;
  pendingPopup.classList.add("show");
  pendingPopup.setAttribute("aria-hidden", "false");

  window.setTimeout(() => {
    pendingPopup.classList.remove("show");
    pendingPopup.setAttribute("aria-hidden", "true");
  }, 5200);
}

packageGrid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-pack]");
  if (!card) return;
  selectedPack = packs.find((pack) => pack.id === card.dataset.pack);
  renderPackages();
  syncSummary();
  resetTimeline();
});

document.querySelectorAll(".app-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".app-chip").forEach((item) => item.classList.remove("active"));
    chip.classList.add("active");
  });
});

playerUid.addEventListener("input", sanitizePlayerUid);

payButton.addEventListener("click", () => {
  const uid = playerUid.value.trim();
  if (uid.length < 6) {
    formError.textContent = "Enter a valid Indian Free Fire UID before payment.";
    playerUid.focus();
    return;
  }

  formError.textContent = "";
  const orderId = makeOrderId();
  currentUpiUrl = buildUpiUrl(orderId, uid);
  openPaymentModal(orderId);

  if (isMobileDevice()) {
    window.setTimeout(() => {
      window.location.href = currentUpiUrl;
    }, 250);
  }

  simulatePaid.dataset.order = orderId;
});

openUpiLink.addEventListener("click", () => {
  openUpiLink.href = currentUpiUrl;
});

simulatePaid.addEventListener("click", () => {
  showPendingSubmission(simulatePaid.dataset.order || makeOrderId());
});

closeModal.addEventListener("click", closePaymentModal);

paymentModal.addEventListener("click", (event) => {
  if (event.target === paymentModal) {
    closePaymentModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePaymentModal();
  }
});

region.value = fixedRegion;
renderPackages();
syncSummary();
