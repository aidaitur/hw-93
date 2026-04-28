import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    Body,
    Query,
    UseInterceptors,
    UploadedFile,
    UseGuards
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FileInterceptor } from '@nestjs/platform-express';
import { Album, AlbumDocument } from '../schemas/album.schema';
import { multerOptions } from '../multer-config';
import { CreateAlbumDto } from './create-album.dto';
import { TokenAuthGuard } from '../auth/token-auth.guard';
import { RoleGuard } from '../auth/role.guard';

@Controller('albums')
export class AlbumsController {
    constructor(
        @InjectModel(Album.name) private albumModel: Model<AlbumDocument>
    ) {}

    @Get()
    async getAll(@Query('artist') artistId: string) {
        const filter = artistId ? { artist: artistId } : {};
        return this.albumModel.find(filter).populate('artist');
    }

    @Get(':id')
    async getOne(@Param('id') id: string) {
        return this.albumModel.findById(id).populate('artist');
    }

    @Post()
    @UseGuards(TokenAuthGuard)
    @UseInterceptors(FileInterceptor('image', multerOptions('albums')))
    async create(@Body() albumDto: CreateAlbumDto, @UploadedFile() file: Express.Multer.File) {
        const album = new this.albumModel({
            title: albumDto.title,
            artist: albumDto.artist,
            year: albumDto.year,
            image: file ? '/uploads/albums/' + file.filename : null,
        });
        return album.save();
    }

    @Delete(':id')
    @UseGuards(TokenAuthGuard, RoleGuard)
    async delete(@Param('id') id: string) {
        return this.albumModel.findByIdAndDelete(id);
    }
}