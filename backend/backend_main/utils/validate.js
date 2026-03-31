const isEmpty = (value) => {
  return value === undefined || value === null || value === "";
};

const validateRequired = (fields, body) => {
  for (let field of fields) {
    if (isEmpty(body[field])) {
      return `${field} is required`;
    }
  }
  return null;
};

module.exports = {
  validateRequired
};