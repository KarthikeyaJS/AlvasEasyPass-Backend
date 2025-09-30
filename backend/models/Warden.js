const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const wardenSchema = new Schema({
name: { type: String, required: true },
phone: { type: String, required: true },
password: { type: String, required: true },
assignedDivisions: [{
type: Schema.Types.ObjectId,
ref: 'Division'
}],
currentPassRequestPending: [{
type: Schema.Types.ObjectId,
ref: 'Pass'
}],
currentPassRequestApproved: [{
type: Schema.Types.ObjectId,
ref: 'Pass'
}],
currentPassOngoing: [{
type: Schema.Types.ObjectId,
ref: 'Pass'
}],
passHistory:[{
    type:Schema.Types.ObjectId,
    ref:'Pass'
}],
role: { type: String, default: 'warden' },
createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Warden', wardenSchema);