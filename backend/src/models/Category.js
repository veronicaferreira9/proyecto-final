
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 2
    },
    description: {
        type: String,
        required: true,
        trim: true
    }
});

const Category = mongoose.model("Category", categorySchema);

export default Category;

