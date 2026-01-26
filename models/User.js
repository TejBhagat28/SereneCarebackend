// models/User.js
import { ObjectId } from "mongodb";

export default class User {
  constructor(db) {
    this.collection = db.collection("users");
  }

  async createUser({ name, email, password }) {
    const existingUser = await this.collection.findOne({ email });
    if (existingUser) throw new Error("User already exists");

    const result = await this.collection.insertOne({ name, email, password });
    return result;
  }

  async findByEmail(email) {
    return this.collection.findOne({ email });
  }
}
