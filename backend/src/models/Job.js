/**
 * Job model – describes the shape of one job application document in MongoDB.
 *
 * MongoDB itself is schemaless; Mongoose adds a schema on top so every
 * document has the same fields, types, defaults and basic validation rules.
 * Think of it like a SQL table definition, but stored as JSON-like documents.
 */
const mongoose = require('mongoose');
const { JOB_STATUSES, JOB_TYPES, FIELD_LIMITS } = require('../constants/job');

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: FIELD_LIMITS.company,
    },
    position: {
      // The job title, e.g. "Frontend Developer"
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: FIELD_LIMITS.position,
    },
    location: { type: String, trim: true, maxlength: FIELD_LIMITS.location, default: '' },
    // Stored as text so users can write "₹12 LPA", "$80k–$95k", "Negotiable", etc.
    salary: { type: String, trim: true, maxlength: FIELD_LIMITS.salary, default: '' },
    jobType: { type: String, enum: JOB_TYPES, default: 'Full-time' },
    status: { type: String, enum: JOB_STATUSES, default: 'Applied' },
    appliedDate: { type: Date, required: true, default: Date.now },
    jobLink: { type: String, trim: true, maxlength: FIELD_LIMITS.jobLink, default: '' },
    notes: { type: String, trim: true, maxlength: FIELD_LIMITS.notes, default: '' },
  },
  {
    // Adds createdAt / updatedAt automatically
    timestamps: true,
    toJSON: {
      // Expose "id" instead of "_id" and hide the internal "__v" version key
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

// Indexes speed up the queries we run most often (sorting by date, filtering by status).
jobSchema.index({ appliedDate: -1 });
jobSchema.index({ status: 1 });

module.exports = mongoose.model('Job', jobSchema);
