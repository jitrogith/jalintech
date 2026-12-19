const { fail } = require('../utils/apiResponse');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return fail(res, errors[0]?.message || 'Validation error', 400, errors);
    }
    req[source] = result.data;
    next();
  };
}

module.exports = validate;
