
import User from './user.js'
import Incident from './Incident.js'

// An employee can report multiple incidents.
User.hasMany(Incident, {
  foreignKey: 'reporterId',
  as: 'reportedIncidents',
})

// Each incident has one reporter.
Incident.belongsTo(User, {
  foreignKey: 'reporterId',
  as: 'reporter',
})

// A support engineer can handle multiple incidents.
User.hasMany(Incident, {
  foreignKey: 'assignedTo',
  as: 'assignedIncidents',
})

// Each incident can have one assigned engineer.
Incident.belongsTo(User, {
  foreignKey: 'assignedTo',
  as: 'assignee',
})

export { User, Incident }
