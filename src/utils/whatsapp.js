export const buildWhatsAppBillMessage = ({
  name,
  monthName,
  year,
  totalLiters,
  ratePerLiter,
  totalAmount
}) => {
  return `પ્રમુખ ડેરી
નામ: ${name}
માસ: ${monthName} ${year}

કુલ દૂધ: ${totalLiters} લીટર
દર: ₹${ratePerLiter}

કુલ બિલ: ₹${totalAmount}`;
};

export const makeWhatsAppLink = (phone, text) => {
  const cleaned = phone.replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${cleaned}?text=${encoded}`;
};

