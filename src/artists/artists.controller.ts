import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    Body,
    UseInterceptors,
    UploadedFile,
    UseGuards
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FileInterceptor } from '@nestjs/platform-express';
import { Artist, ArtistDocument } from '../schemas/artist.schema';
import { multerOptions } from '../multer-config';
import { CreateArtistDto } from './create-artist.dto';
import { TokenAuthGuard } from '../auth/token-auth.guard';
import { RoleGuard } from '../auth/role.guard';

@Controller('artists')
export class ArtistsController {
    constructor(
        @InjectModel(Artist.name) private artistModel: Model<ArtistDocument>
    ) {}

    @Get()
    async getAll() {
        return this.artistModel.find();
    }

    @Get(':id')
    async getOne(@Param('id') id: string) {
        return this.artistModel.findById(id);
    }

    @Post()
    @UseGuards(TokenAuthGuard)
    @UseInterceptors(FileInterceptor('image', multerOptions('artists')))
    async create(@Body() artistDto: CreateArtistDto, @UploadedFile() file: Express.Multer.File) {
        const artist = new this.artistModel({
            name: artistDto.name,
            info: artistDto.info,
            image: file ? '/uploads/artists/' + file.filename : null,
        });
        return artist.save();
    }

    @Delete(':id')
    @UseGuards(TokenAuthGuard, RoleGuard)
    async delete(@Param('id') id: string) {
        return this.artistModel.findByIdAndDelete(id);
    }
}