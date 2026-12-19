function parseJsonValue(raw, fallback) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  if (typeof raw === 'object') return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function jsonColumn(DataTypes, fieldName, fallback = []) {
  return {
    type: DataTypes.JSON,
    allowNull: true,
    get() {
      return parseJsonValue(this.getDataValue(fieldName), fallback);
    },
  };
}

module.exports = { jsonColumn, parseJsonValue };
