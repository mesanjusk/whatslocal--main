import crypto from "crypto"
import path from "path"

const cloudName = process.env.CLOUDINARY_CLOUD_NAME
const apiKey = process.env.CLOUDINARY_API_KEY
const apiSecret = process.env.CLOUDINARY_API_SECRET

const normalizeFiles = (files) => {
	if (!files) return []
	return Array.isArray(files) ? files : [files]
}

const buildUploadPayload = async (file) => {
	const buffer = Buffer.from(await file.arrayBuffer())
	const mimeType = file.type || file.mimetype || "application/octet-stream"
	const base64 = buffer.toString("base64")
	return `data:${mimeType};base64,${base64}`
}

const resolvePublicId = (prefix, filename) => {
	const parsed = path.parse(filename || "file")
	return `${prefix}/${parsed.name}`
}

const createSignature = (params) => {
	const sortedParams = Object.keys(params)
		.sort()
		.map((key) => `${key}=${params[key]}`)
		.join("&")

	return crypto.createHash("sha1").update(`${sortedParams}${apiSecret}`).digest("hex")
}

const uploadFile = async (files, prefix) => {
	const normalizedFiles = normalizeFiles(files)

	const uploadPromises = normalizedFiles.map(async (file) => {
		const uploadPayload = await buildUploadPayload(file)
		const publicId = resolvePublicId(prefix, file.name)
		const timestamp = Math.floor(Date.now() / 1000)
		const signature = createSignature({ overwrite: "true", public_id: publicId, timestamp })

		const formData = new FormData()
		formData.append("file", uploadPayload)
		formData.append("api_key", apiKey)
		formData.append("timestamp", timestamp.toString())
		formData.append("signature", signature)
		formData.append("public_id", publicId)
		formData.append("overwrite", "true")

		const response = await fetch(
			`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
			{
				method: "POST",
				body: formData,
			}
		)

		if (!response.ok) {
			const errorText = await response.text()
			throw new Error(`Cloudinary upload failed: ${errorText}`)
		}

		const result = await response.json()

		return {
			url: result.secure_url,
			name: file.name,
		}
	})

	return Promise.all(uploadPromises)
}

const extractPublicId = (url) => {
	try {
		const parsedUrl = new URL(url)
		const uploadMarker = "/upload/"
		const uploadIndex = parsedUrl.pathname.indexOf(uploadMarker)

		if (uploadIndex === -1) return null

		let publicIdPath = parsedUrl.pathname.slice(uploadIndex + uploadMarker.length)
		publicIdPath = publicIdPath.replace(/^v\d+\//, "")
		publicIdPath = publicIdPath.replace(/\.[^/.]+$/, "")

		return publicIdPath
	} catch (error) {
		console.error("Failed to parse Cloudinary URL", error)
		return null
	}
}

const deleteFile = async (url) => {
	const publicId = extractPublicId(url)
	if (!publicId) return

	const timestamp = Math.floor(Date.now() / 1000)
	const signature = createSignature({ public_id: publicId, timestamp })

	const formData = new FormData()
	formData.append("public_id", publicId)
	formData.append("api_key", apiKey)
	formData.append("timestamp", timestamp.toString())
	formData.append("signature", signature)

	const response = await fetch(
		`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
		{
			method: "POST",
			body: formData,
		}
	)

	if (!response.ok) {
		const errorText = await response.text()
		throw new Error(`Cloudinary deletion failed: ${errorText}`)
	}
}

const s3Module = {
	uploadFile,
	deleteFile,
}

export default s3Module
