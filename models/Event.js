import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  title: { type: String, required: true },
  eventType: { type: String, enum: ['Party', 'Private Event', 'Club Event', 'Social Gathering', 'Other'], required: true },
  eventTypeOther: { type: String, default: '' },
  description: { type: String, default: '' },

  hostName: { type: String, default: '' },

  venue: {
    name: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    country: { type: String, default: '' },
  },

  eventDate: { type: Date },
  startTime: { type: String, default: '' },
  endTime: { type: String, default: '' },

  ticketPrice: { type: String, default: '' },
  paymentMethod: { type: String, default: '' },
  paymentMethodOther: { type: String, default: '' },

  participation: {
    singleMale: [{ type: String, enum: ['Straight', 'Gay', 'Bi'] }],
    singleFemale: [{ type: String, enum: ['Straight', 'Lesbian', 'Bi'] }],
    couples: [{ type: String, enum: ['Straight Couple', 'Male Bi / Female Bi', 'Male Straight / Female Bi', 'Male Bi / Female Straight'] }],
  },

  dressCode: {
    ladiesDressCode: { type: String, default: '' },
    ladiesColourCode: { type: String, default: '' },
    gentsDressCode: { type: String, default: '' },
    gentsColourCode: { type: String, default: '' },
  },

  refreshments: {
    foodProvided: { type: Boolean, default: false },
    softDrinksProvided: { type: Boolean, default: false },
    liquorProvided: { type: Boolean, default: false },
    bitesProvided: { type: Boolean, default: false },
    byof: { type: Boolean, default: false },
  },

  houseRules: { type: String, default: '' },

  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  coverImage: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.Event || mongoose.model('Event', EventSchema);
