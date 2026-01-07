import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"

const bucketName = process.env.S3_BUCKET_NAME
const bucketRegion = process.env.S3_BUCKET_REGION
const accessKey = process.env.S3_ACCESS_KEY
const secretKey = process.env.S3_SECRET_KEY

const s3 = new S3Client({
	credentials: {
		accessKeyId: accessKey,
		secretAccessKey: secretKey,
	},
	region: bucketRegion,
})

const uploadFile = async (files, prefix) => {
	const uploadPromises = files.map(async (file) => {
		const params = {
			Bucket: bucketName,
			Key: `${prefix}/${file.name}`,
			Body: Buffer.from(await file.arrayBuffer()),
			ContentType: file.mimetype,
		}

		const command = new PutObjectCommand(params)
		await s3.send(command)

		return {
			url: `https://${bucketName}.s3.${bucketRegion}.amazonaws.com/${params.Key}`,
			name: file.name,
		}
	})

	return Promise.all(uploadPromises)
}

const deleteFile = async (url) => {
	const input = {
		Bucket: bucketName,
		Key: url.split("amazonaws.com/")[1],
	}

	const command = new DeleteObjectCommand(input)
	await s3.send(command)
}

const s3Module = {
	uploadFile,
	deleteFile,
}

export default s3Module
