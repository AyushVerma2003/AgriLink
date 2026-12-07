const cloudinary = require('../config/cloudinary');

const uploadBufferToCloudinary = (buffer, options = {}) => {
	if (!buffer) {
		return Promise.reject(new Error('No image data was provided for upload'));
	}

	if (
		!process.env.CLOUDINARY_CLOUD_NAME ||
		!process.env.CLOUDINARY_API_KEY ||
		!process.env.CLOUDINARY_API_SECRET
	) {
		return Promise.reject(new Error('Cloudinary image upload is not configured'));
	}

	return new Promise((resolve, reject) => {
		const uploadStream = cloudinary.uploader.upload_stream(
			{
				folder: 'agrilink/products',
				resource_type: 'image',
				secure: true,
				...options,
			},
			(error, result) => {
				if (error) {
					return reject(new Error('Cloudinary image upload failed'));
				}

				resolve({
					secure_url: result.secure_url,
					public_id: result.public_id,
				});
			}
		);

		uploadStream.end(buffer);
	});
};

module.exports = { uploadBufferToCloudinary };
