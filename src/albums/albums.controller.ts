import { Controller, Get, Post, Delete, Param, Body, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FileInterceptor } from '@nestjs/platform-express';
import { Album, AlbumDocument } from '../schemas/album.schema';
import { multerOptions } from '../multer-config';
import { CreateAlbumDto } from './create-album.dto';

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
    async delete(@Param('id') id: string) {
        return this.albumModel.findByIdAndDelete(id);
    }
}