export function getFormObject(formElement) {
  return Object.fromEntries(new FormData(formElement).entries());
}
