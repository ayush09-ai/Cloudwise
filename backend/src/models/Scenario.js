import mongoose from 'mongoose';

const scenarioSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    input: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    recommendation: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    costs: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

const Scenario = mongoose.model('Scenario', scenarioSchema);

export default Scenario;
