import { Schema, model, Document } from 'mongoose';

export enum DefaultStatus {
  ACTIVE = 'ACTIVE',
  IN_ACTIVE = 'IN_ACTIVE',
}

export interface IMedia extends Document {
  base_url: string;
  root: string;
  folder: string;
  name: string;
  status: DefaultStatus;
}

const mediaSchema: Schema<IMedia> = new Schema({
  base_url: {
    type: String,
    required: true,
  },
  root: {
    type: String,
    required: true,
  },
  folder: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: Object.values(DefaultStatus),
    default: DefaultStatus.IN_ACTIVE,
  },
}, {
  timestamps: true,
});

const Media = model<IMedia>('Media', mediaSchema);

export default Media;
