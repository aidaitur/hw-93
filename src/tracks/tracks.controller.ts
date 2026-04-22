import { Controller, Get, Post, Delete, Param, Body, Query } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Track, TrackDocument } from '../schemas/track.schema';
import { CreateTrackDto } from './create-track.dto';

@Controller('tracks')
export class TracksController {
    constructor(
        @InjectModel(Track.name) private trackModel: Model<TrackDocument>
    ) {}

    @Get()
    async getAll(@Query('album') albumId: string) {
        const filter = albumId ? { album: albumId } : {};
        return this.trackModel.find(filter).populate({
            path: 'album',
            populate: { path: 'artist' }
        });
    }

    @Post()
    async create(@Body() trackDto: CreateTrackDto) {
        const track = new this.trackModel({
            title: trackDto.title,
            album: trackDto.album,
            duration: trackDto.duration,
        });
        return track.save();
    }

    @Delete(':id')
    async delete(@Param('id') id: string) {
        return this.trackModel.findByIdAndDelete(id);
    }
}