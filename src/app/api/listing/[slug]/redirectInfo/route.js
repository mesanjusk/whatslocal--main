import connectToDB from "@/lib/db"
import listingModel from "@/lib/models/listing.model.js"
import { NextResponse } from "next/server"

export const GET = async (req, { params }) => {
	try {
		await connectToDB()
		const { slug } = await params
		const result = await listingModel.aggregate([
			{
				$match: { slug },
			},
			{
				$lookup: {
					from: "sub_categories",
					localField: "subCategory",
					foreignField: "_id",
					as: "subCategory",
				},
			},
			{
				$lookup: {
					from: "categories",
					localField: "subCategory.category",
					foreignField: "_id",
					as: "category",
				},
			},
			{
				$project: {
					subCategory: {
						$first: "$subCategory.slug",
					},
					category: {
						$first: "$category.slug",
					},
				},
			},
		])

		return NextResponse.json(result?.[0])
	} catch (error) {
		console.error(error)
		return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
	}
}
