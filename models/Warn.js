const mongoose = require('mongoose');

const warnSchema = new mongoose.Schema({
  userId: String,
  guildId: String,
  warns: [
    {
      reason: String,
      moderator: String,
      date: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model('Warn', warnSchema);