const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const divisionSchema = new Schema({
name: {
type: String,
required: true,
unique: true
},
hostelBlock: {
type: Schema.Types.ObjectId,
ref: 'HostelBlock',
required: true
},
students: [{
type: Schema.Types.ObjectId,
ref: 'Student'
}],
wardens: [{
type: Schema.Types.ObjectId,
ref: 'Warden'
}]
}, { timestamps: true });

module.exports = mongoose.model('Division', divisionSchema);