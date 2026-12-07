const multer = require('multer');

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const allowedExtensions = new Set(['jpg', 'jpeg', 'png', 'webp']);

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
	const extension = file.originalname.split('.').pop()?.toLowerCase();

	if (!allowedMimeTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
		const error = new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname);
		error.message = 'Only JPG, JPEG, PNG, and WEBP images are allowed';
		return callback(error);
	}

	callback(null, true);
};

const upload = multer({
	storage,
	fileFilter,
	limits: {
		fileSize: 5 * 1024 * 1024,
	},
});

const productImageUpload = (req, res, next) => {
	upload.array('images', 5)(req, res, (error) => {
		if (!error) return next();

		res.status(400);
		if (error.code === 'LIMIT_FILE_SIZE') {
			return next(new Error('Each product image must be 5MB or smaller'));
		}
		if (error.code === 'LIMIT_UNEXPECTED_FILE') {
			return next(new Error(error.message || 'Only JPG, JPEG, PNG, and WEBP images are allowed'));
		}
		return next(new Error('Product image upload failed'));
	});
};

module.exports = {
	upload,
	productImageUpload,
};
