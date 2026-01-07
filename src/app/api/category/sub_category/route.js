import connectToDB from "@/lib/db"
import categoryModel from "@/lib/models/category.model"

export const GET = async () => {
	try {
		await connectToDB()
		const categories = await categoryModel.aggregate([
			{
				$lookup: {
					from: "sub_categories",
					localField: "_id",
					foreignField: "category",
					pipeline: [
						{
							$project: {
								title: 1,
							},
						},
						{
							$sort: {
								sortOrder: 1,
							},
						},
					],
					as: "subCategories",
				},
			},
			{
				$sort: {
					sortOrder: 1,
				},
			},
			{
				$unset: "sortOrder",
			},
		])
		return Response.json(categories)
	} catch (error) {
		return Response.error(error.message)
	}
}
