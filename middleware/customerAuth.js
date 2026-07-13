const Customer = require("../models/customer");

async function loadCustomer(req, res, next) {
    res.locals.currentCustomer = null;

    if (!req.session || !req.session.customerId) {
        return next();
    }

    try {
        const customer = await Customer.findById(req.session.customerId).select("-password");

        if (!customer || customer.isLocked) {
            delete req.session.customerId;
            delete req.session.customerName;
            return next();
        }

        req.customer = customer;
        res.locals.currentCustomer = customer;
        return next();
    } catch (err) {
        console.log(err);
        return next();
    }
}

function requireCustomer(req, res, next) {
    if (req.session && req.session.customerId) {
        return next();
    }

    return res.redirect("/login");
}

module.exports = {
    loadCustomer,
    requireCustomer
};
