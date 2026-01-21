export function validatePhone(phone) {
    const phoneRegex = /^1[3456789]\d{9}$/;
    return phoneRegex.test(phone);
}