import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';

import { Artist, ArtistSchema } from './schemas/artist.schema';
import { Album, AlbumSchema } from './schemas/album.schema';
import { Track, TrackSchema } from './schemas/track.schema';
import { User, UserSchema } from './schemas/user.schema';

import { ArtistsController } from './artists/artists.controller';
import { AlbumsController } from './albums/albums.controller';
import { TracksController } from './tracks/tracks.controller';
import { UsersController } from './users/users.controller';

import { AuthService } from './auth/auth.service';
import { LocalStrategy } from './auth/local.strategy';
import { TokenAuthGuard } from './auth/token-auth.guard';
import { RoleGuard } from './auth/role.guard';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost/music-app'),
    MongooseModule.forFeature([
      { name: Artist.name, schema: ArtistSchema },
      { name: Album.name, schema: AlbumSchema },
      { name: Track.name, schema: TrackSchema },
      { name: User.name, schema: UserSchema },
    ]),
    PassportModule,
  ],
  controllers: [
    ArtistsController,
    AlbumsController,
    TracksController,
    UsersController
  ],
  providers: [
    AuthService,
    LocalStrategy,
    TokenAuthGuard,
    RoleGuard
  ],
})
export class AppModule {}