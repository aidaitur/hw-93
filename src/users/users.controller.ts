import { Controller, Post, Body, Req, UseGuards, Delete } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
import { AuthGuard } from '@nestjs/passport';
import { TokenAuthGuard } from '../auth/token-auth.guard';
import type { Request } from 'express';

interface RequestWithUser extends Request {
    user: UserDocument;
}

@Controller('users')
export class UsersController {
    constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

    @Post()
    async register(@Body() body: User): Promise<User> {
        const user = new this.userModel({
            email: body.email,
            password: body.password,
            displayName: body.displayName,
            role: body.role || 'user',
        });
        user.generateToken();
        return await user.save();
    }

    @UseGuards(AuthGuard('local'))
    @Post('sessions')
    async login(@Req() req: RequestWithUser): Promise<User> {
        return req.user;
    }

    @UseGuards(TokenAuthGuard)
    @Delete('sessions')
    async logout(@Req() req: RequestWithUser): Promise<{ message: string }> {
        const user = req.user;
        user.generateToken();
        await user.save();
        return { message: 'Success' };
    }
}