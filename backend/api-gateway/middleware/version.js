export const apiVersion = (req, res, next) => {
  const pathParts = req.path.split('/');
  const versionIndex = pathParts.indexOf('api') + 1;
  const version = pathParts[versionIndex];
  
  req.apiVersion = (version && version.startsWith('v')) ? version : 'v1';
  res.setHeader('API-Version', req.apiVersion);
  next();
};

export const requireVersion = (minVersion) => {
  return (req, res, next) => {
    const current = parseInt(req.apiVersion.replace('v', ''));
    const required = parseInt(minVersion.replace('v', ''));
    
    if (current < required) {
      return res.status(400).json({
        error: 'API version not supported',
        required: minVersion,
        current: req.apiVersion
      });
    }
    next();
  };
};
