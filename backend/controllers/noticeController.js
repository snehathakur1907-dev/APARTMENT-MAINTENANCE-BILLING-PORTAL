const Notice = require('../models/Notice');
const { addActivity } = require('../utils/activityLog');

const getNotices = async (req, res) => {
  try {
    const notices = await Notice.find()
      .populate('postedBy', 'name role')
      .sort({ isPinned: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { notices },
      message: 'Notices fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to fetch notices',
    });
  }
};

const createNotice = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Title and content are required',
      });
    }

    const notice = await Notice.create({
      title,
      content,
      postedBy: req.user._id,
      updatedAt: new Date(),
    });

    const populatedNotice = await Notice.findById(notice._id).populate('postedBy', 'name role');

    addActivity({
      type: 'notice',
      actor: req.user?.name || 'Admin',
      message: `Notice posted: ${title}`,
    });

    return res.status(201).json({
      success: true,
      data: { notice: populatedNotice },
      message: 'Notice posted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to post notice',
    });
  }
};

const updateNotice = async (req, res) => {
  try {
    const { title, content } = req.body;
    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      {
        ...(title !== undefined ? { title } : {}),
        ...(content !== undefined ? { content } : {}),
        updatedAt: new Date(),
      },
      { new: true, runValidators: true }
    ).populate('postedBy', 'name role');

    if (!notice) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Notice not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: { notice },
      message: 'Notice updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to update notice',
    });
  }
};

const togglePinNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Notice not found',
      });
    }

    notice.isPinned = !notice.isPinned;
    notice.updatedAt = new Date();
    await notice.save();

    const populatedNotice = await Notice.findById(notice._id).populate('postedBy', 'name role');

    return res.status(200).json({
      success: true,
      data: { notice: populatedNotice },
      message: populatedNotice.isPinned ? 'Notice pinned successfully' : 'Notice unpinned successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to toggle notice pin',
    });
  }
};

const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        data: {},
        message: 'Notice not found',
      });
    }

    addActivity({
      type: 'notice',
      actor: req.user?.name || 'Admin',
      message: `Notice deleted: ${notice.title}`,
    });

    return res.status(200).json({
      success: true,
      data: {},
      message: 'Notice deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: {},
      message: error.message || 'Unable to delete notice',
    });
  }
};

module.exports = {
  getNotices,
  createNotice,
  updateNotice,
  togglePinNotice,
  deleteNotice,
};
