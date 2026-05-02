const Service = require("../models/Service");
const mongoose = require("mongoose");

// CREATE
exports.createService = async (req, res) => {
  try {
    const data = req.body;

    if (!data.name || !data.shortDescription || data.price === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (isNaN(data.price)) {
      return res.status(400).json({ message: "Invalid price" });
    }

    if (data.discount !== undefined && isNaN(data.discount)) {
      return res.status(400).json({ message: "Invalid discount" });
    }

    if (data.trialDays !== undefined && isNaN(data.trialDays)) {
      return res.status(400).json({ message: "Invalid trial days" });
    }

    if (data.duration !== undefined && isNaN(data.duration)) {
      return res.status(400).json({ message: "Invalid duration" });
    }

    const normalizedBillingType = data.billingType === "onetime" ? "onetime" : data.billingType;

    const service = await Service.create({
      ...data,
      billingType: normalizedBillingType,
      price: Number(data.price),
      duration: data.duration !== undefined ? Number(data.duration) : 30,
      trialDays: data.trialDays !== undefined ? Number(data.trialDays) : 14,
      discount: data.discount !== undefined ? Number(data.discount) : 0,
    });

    res.status(201).json({
      message: "Service created successfully",
      service,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// GET ALL (with filters)
exports.getAllServices = async (req, res) => {
  try {
    const { category, isActive, billingType, search } = req.query;

    let filter = {};

    if (category) filter.category = category;
    if (billingType) filter.billingType = billingType;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const services = await Service.find(filter).sort({
      sortOrder: 1,
      createdAt: -1,
    });

    res.json(services);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// GET ONE
exports.getServiceById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    res.json(service);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// UPDATE
exports.updateService = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const updatedData = { ...req.body };

    if (req.body.price !== undefined) {
      if (isNaN(req.body.price)) {
        return res.status(400).json({ message: "Invalid price" });
      }
      updatedData.price = Number(req.body.price);
    }

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      updatedData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    res.json({
      message: "Service updated successfully",
      service,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// DELETE
exports.deleteService = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    res.json({ message: "Service deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};