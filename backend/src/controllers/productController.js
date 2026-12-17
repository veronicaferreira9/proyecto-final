import Product from "../models/Product.js";
import Category from "../models/Category.js";

// CREATE: Crear un producto
export const createProduct = async (req, res) => {
    try {
        const { category } = req.body;

        const existingCategory = await Category.findById(category);

        if (!existingCategory) {
            return res.status(400).json({
                message: "La categoría indicada no existe"
            });
        }

        const newProduct = new Product(req.body);

        const savedProduct = await newProduct.save();

        res.status(201).json({
            message: "Producto creado correctamente",
            product: savedProduct
        });

    } catch (error) {
        res.status(500).json({
            message: "Error al crear el producto",
            error: error.message
        });
    }
};

// READ: Obtener todos los productos
export const getProducts = async (req, res) => {
    try {
        const products = await Product.find().populate("category");

        res.status(200).json(products);

    } catch (error) {
        res.status(500).json({
            message: "Error al obtener los productos",
            error: error.message
        });
    }
};

// READ: Obtener un producto por ID
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate("category");

        if (!product) {
            return res.status(404).json({
                message: "Producto no encontrado"
            });
        }

        res.status(200).json(product);

    } catch (error) {
        res.status(500).json({
            message: "Error al obtener el producto",
            error: error.message
        });
    }
};

// UPDATE: Actualizar un producto
export const updateProduct = async (req, res) => {
    try {
        if (req.body.category) {
            const existingCategory = await Category.findById(
                req.body.category
            );

            if (!existingCategory) {
                return res.status(400).json({
                    message: "La categoría indicada no existe"
                });
            }
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate("category");

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Producto no encontrado"
            });
        }

        res.status(200).json({
            message: "Producto actualizado correctamente",
            product: updatedProduct
        });

    } catch (error) {
        res.status(500).json({
            message: "Error al actualizar el producto",
            error: error.message
        });
    }
};

// DELETE: Eliminar un producto
export const deleteProduct = async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Producto no encontrado"
            });
        }

        res.status(200).json({
            message: "Producto eliminado correctamente",
            product: deletedProduct
        });

    } catch (error) {
        res.status(500).json({
            message: "Error al eliminar el producto",
            error: error.message
        });
    }
};

