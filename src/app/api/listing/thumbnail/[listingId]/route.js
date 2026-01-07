import connectToDB from "@/lib/db"
import listingModel from "@/lib/models/listing.model"
import s3Module from "@/lib/s3"
import { Types } from "mongoose"
import { NextResponse } from "next/server"

export const POST = async (req, { params }) => {
	try {
		await connectToDB()
		const { listingId } = await params
		const formData = await req.formData()

		const file = formData.get("file")
		if (!file) throw new Error({ error: "No files received." })

		const updatedResults = await s3Module.uploadFile([file], listingId)
		const updatedUrl = updatedResults?.[0]?.url

		const currentUrl = (await listingModel.findById(listingId, { thumbnail: 1 }))?.thumbnail

		if (currentUrl && updatedUrl && currentUrl !== updatedUrl)
			await s3Module.deleteFile(currentUrl)

		await listingModel.findByIdAndUpdate(new Types.ObjectId(listingId), {
			thumbnail: updatedUrl,
		})

		return Response.json({ url: updatedUrl })
	} catch (error) {
		console.error(error)
		return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
	}
}
