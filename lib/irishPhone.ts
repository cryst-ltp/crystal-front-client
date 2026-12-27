// Irish phone helpers shared by booking and gift voucher checkout.
// The form stores only the local part (no +353 / leading 0); the prefix is added on submit.

export function normalizeIrishPhone(raw: string): string {
  let local = raw.replace(/\D/g, "");
  if (local.startsWith("353")) local = local.slice(3);
  if (local.startsWith("0")) local = local.slice(1);
  return local.slice(0, 9);
}

export function isValidIrishPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return false;
  let local = digits;
  if (local.startsWith("353")) local = local.slice(3);
  if (local.startsWith("0")) local = local.slice(1);
  if (local.length < 7 || local.length > 9) return false;
  if (!/^[1-9]/.test(local)) return false;
  return true;
}
