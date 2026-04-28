import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';

const SALT_WORK_FACTOR = 10;

export interface UserMethods {
    checkPassword(password: string): Promise<boolean>;
    generateToken(): void;
}

export type UserDocument = User & Document & UserMethods;

@Schema()
export class User {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop({ required: true })
    token: string;

    @Prop()
    displayName: string;

    @Prop({ required: true, default: 'user', enum: ['user', 'admin'] })
    role: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.methods.generateToken = function (this: UserDocument) {
    this.token = nanoid();
};

UserSchema.methods.checkPassword = function (this: UserDocument, password: string) {
    return bcrypt.compare(password, this.password);
};

UserSchema.pre<UserDocument>('save', async function () {
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(SALT_WORK_FACTOR);
        this.password = await bcrypt.hash(this.password, salt);
    }

    if (!this.token) {
        this.token = nanoid();
    }

});
UserSchema.set('toJSON', {
    transform: (_doc, ret: Partial<User>) => {
        delete ret.password;
        return ret;
    },
});