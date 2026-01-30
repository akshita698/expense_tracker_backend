const { MongoClient, ObjectId } = require('mongodb');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const config = require('../config');

class ResetToken {
  constructor(db) {
    this.collection = db.collection('resetTokens');
  }

  // Create a new reset token
  async createToken(userId) {
    const token = uuidv4();
    const hashedToken = await bcrypt.hash(token, 10);
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

    const result = await this.collection.insertOne({
      userId: new ObjectId(userId),
      token: hashedToken,
      expiresAt,
      used: false,
      createdAt: new Date()
    });

    return {
      id: result.insertedId,
      token, // Return the plain token for the email
      expiresAt
    };
  }

  // Verify a reset token
  async verifyToken(userId, token) {
    const resetToken = await this.collection.findOne({
      userId: new ObjectId(userId),
      used: false,
      expiresAt: { $gt: new Date() }
    });

    if (!resetToken) {
      return false;
    }

    const isValid = await bcrypt.compare(token, resetToken.token);
    if (!isValid) {
      return false;
    }

    // Mark token as used
    await this.collection.updateOne(
      { _id: resetToken._id },
      { $set: { used: true } }
    );

    return true;
  }

  // Invalidate all tokens for a user
  async invalidateUserTokens(userId) {
    await this.collection.updateMany(
      { userId: new ObjectId(userId), used: false },
      { $set: { used: true } }
    );
  }
}

module.exports = ResetToken;
