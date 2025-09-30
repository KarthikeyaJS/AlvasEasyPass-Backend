const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const coordinatorSchema = new mongoose.Schema({
name: { type: String, required: true },
phone: { type: String, required: true },
password: { type: String, required: true },
coordinatorType: { type: String, enum: ['lab', 'library', 'sports'], required: true },
assignedArea: { type: String, required: true }, // e.g., "Chemistry Lab"
currentPassIncoming: [{
type: Schema.Types.ObjectId,
ref: 'Pass'
}],
currentPassOutgoing: [{
type: Schema.Types.ObjectId,
ref: 'Pass'
}],
role: { type: String, default: 'coordinator' },
createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Coordinator', coordinatorSchema);