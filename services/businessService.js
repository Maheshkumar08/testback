const bcrypt = require("bcrypt");
const supabase = require("../config/supabase");
const { signToken } = require("../utils/jwt");
const { AppError } = require("../middleware/errorHandler");

const SALT_ROUNDS = 12;

async function registerBusiness({ businessName, email, password }) {
  try {
    email = email.toLowerCase().trim();

    const { data: existing, error } = await supabase
      .from("businesses")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (error) throw error;

    if (existing) {
      throw new AppError("An account with this email already exists", 409);
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    const { data, error: insertError } = await supabase
      .from("businesses")
      .insert([
        {
          business_name: businessName,
          email,
          password_hash: hash,
        },
      ])
      .select()
      .single();

    if (insertError) {
      console.error("INSERT ERROR:", insertError);
      throw insertError;
    }

    const token = signToken({
      businessId: data.id,
      email: data.email,
    });

    return {
      token,
      business: data,
    };
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    throw err;
  }
}

async function loginBusiness({ email, password }) {
  try {
    email = email.toLowerCase().trim();

    const { data, error } = await supabase
      .from("businesses")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error) throw error;

    if (!data) throw new AppError("Invalid email or password", 401);

    const match = await bcrypt.compare(password, data.password_hash);

    if (!match) throw new AppError("Invalid email or password", 401);

    const token = signToken({
      businessId: data.id,
      email: data.email,
    });

    return {
      token,
      business: data,
    };
  } catch (err) {
    console.error(err);
    throw new AppError(err.message, 500);
  }
}

module.exports = {
  registerBusiness,
  loginBusiness,
};
