
import Category from "../models/Category.js";
import Product from "../models/Product.js";

// CREATE: Crear una categoría
export const createCategory = async (req, res) => {
    try {
        const newCategory = new Category(req.body);

        const savedCategory = await newCategory.save();

        res.status(201).json({
            message: "Categoría creada correctamente",
            category: savedCategory
        });

    } catch (error) {
        res.status(500).json({
            message: "Error al crear la categoría",
            error: error.message
        });
    }
};

// READ: Obtener todas las categorías
export const getCategories = async (req, res) => {
    try {
        const categories = await Category.find();

        res.status(200).json(categories);

    } catch (error) {
        res.status(500).json({
            message: "Error al obtener las categorías",
            error: error.message
        });
    }
};

// READ: Obtener una categoría por ID
export const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                message: "Categoría no encontrada"
            });
        }

        res.status(200).json(category);

    } catch (error) {
        res.status(500).json({
            message: "Error al obtener la categoría",
            error: error.message
        });
    }
};

// UPDATE: Actualizar una categoría
export const updateCategory = async (req, res) => {
    try {
        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedCategory) {
            return res.status(404).json({
                message: "Categoría no encontrada"
            });
        }

        res.status(200).json({
            message: "Categoría actualizada correctamente",
            category: updatedCategory
        });

    } catch (error) {
        res.status(500).json({
            message: "Error al actualizar la categoría",
            error: error.message
        });
    }
};

// DELETE: Eliminar una categoría
export const deleteCategory = async (req, res) => {
    try {
        // Comprobar si existen productos asociados
        const product = await Product.findOne({
            category: req.params.id
        });

        if (product) {
            return res.status(409).json({
                message: "No se puede eliminar la categoría porque tiene productos asociados"
            });
        }

        const deletedCategory = await Category.findByIdAndDelete(
            req.params.id
        );

        if (!deletedCategory) {
            return res.status(404).json({
                message: "Categoría no encontrada"
            });
        }

        res.status(200).json({
            message: "Categoría eliminada correctamente",
            category: deletedCategory
        });

    } catch (error) {
        res.status(500).json({
            message: "Error al eliminar la categoría",
            error: error.message
        });
    }
};
