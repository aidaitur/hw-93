import { diskStorage } from 'multer';
import { extname } from 'path';

export const multerOptions = (dest: string) => ({
    storage: diskStorage({
        destination: `./public/uploads/${dest}`,
        filename: (req, file, callback) => {
             const name = Date.now() + extname(file.originalname);
            callback(null, name);
        },
    }),
});