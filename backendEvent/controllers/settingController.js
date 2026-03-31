import Admin from '../models/AdminModel.js';

// GET profile
export const getProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-password');
    res.json({
      profile: { name: admin.name, email: admin.email },
      notifications: admin.notifications,
      config: admin.config
    });
  } catch(err){
    res.status(500).json({ message: 'Server error' });
  }
};

// UPDATE profile
export const updateProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    admin.name = req.body.name || admin.name;
    admin.email = req.body.email || admin.email;
    await admin.save();
    res.json({ message: 'Profile updated' });
  } catch(err){
    res.status(500).json({ message: 'Server error' });
  }
};

// CHANGE password
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin.id);

    if(!await admin.matchPassword(oldPassword)){
      return res.status(400).json({ message: 'Old password is incorrect' });
    }

    admin.password = newPassword;
    await admin.save();
    res.json({ message: 'Password changed' });
  } catch(err){
    res.status(500).json({ message: 'Server error' });
  }
};

// UPDATE notifications & config
export const updateSettings = async (req, res) => {
  try {
    const { notifications, config } = req.body;
    const admin = await Admin.findById(req.admin.id);

    if(notifications) admin.notifications = { ...admin.notifications, ...notifications };
    if(config) admin.config = { ...admin.config, ...config };

    await admin.save();
    res.json({ message: 'Settings updated' });
  } catch(err){
    res.status(500).json({ message: 'Server error' });
  }
};
