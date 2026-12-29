import mongoose from 'mongoose'

const priceSettingSchema = new mongoose.Schema(
  {
    pageCount: {
      type: Number,
      required: [true, 'Page count is required'],
      unique: true,
      min: 1,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

const PriceSetting =
  mongoose.models.PriceSetting || mongoose.model('PriceSetting', priceSettingSchema)

export default PriceSetting
