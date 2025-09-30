const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const passSchema = new Schema({
student: {
type: Schema.Types.ObjectId,
ref: 'Student',
required: true
},
passType: {
type: Schema.Types.ObjectId,
ref: 'PassType',
required: true
},
reason: {
type: String
// Optional field if you want to allow students to give a reason for outing, internship, etc.
},
startTime: {
type: Date,
required: true
},
endTime: {
type: Date,
required: true
},
status: {
type: String,
enum: ['pending', 'approved', 'inLab','outLab','rejected', 'completed','ongoing'],
default: 'pending'
},
approvedBy: {
type: Schema.Types.ObjectId,
ref: 'Warden',
default: null
},
inTime: {
type: Date,
default: null                     
},
outTime: {
type: Date,
default: null
},
returnedTime:{
    type:Date,
    default:null
},
}, { timestamps: true });

module.exports = mongoose.model('Pass', passSchema);