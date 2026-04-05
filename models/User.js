const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    userId:    { type: String, required: true },
    guildId:   { type: String, required: true },
    xp:        { type: Number, default: 0 },
    level:     { type: Number, default: 1 },
    totalCmds: { type: Number, default: 0 }, // how many commands they've run
    lastSeen:  { type: Date,   default: Date.now },
  },
  { timestamps: true }
);

userSchema.index({ userId: 1, guildId: 1 }, { unique: true });

// Quick XP-to-level formula — adjust the curve however you like
userSchema.methods.xpToNextLevel = function () {
  return Math.floor(100 * Math.pow(this.level, 1.5));
};

userSchema.methods.addXp = async function (amount) {
  const gained = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (!gained) return { leveledUp: false, newLevel: this.level };

  this.xp += gained;

  let leveledUp = false;
  while (this.xp >= this.xpToNextLevel()) {
    this.xp -= this.xpToNextLevel();
    this.level += 1;
    leveledUp = true;
  }

  await this.save();
  return { leveledUp, newLevel: this.level };
};

// Upsert helper so commands don't need to repeat find-or-create
userSchema.statics.findOrCreate = async function (userId, guildId) {
  return this.findOneAndUpdate(
    { userId, guildId },
    { $setOnInsert: { userId, guildId } },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );
};

module.exports = mongoose.model('User', userSchema);
