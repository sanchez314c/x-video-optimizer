# Governance

## Project Leadership

X Video Optimizer is a solo project led by Jason Paul Michaels.

### Role of the Maintainer

The maintainer has final authority over:

- Project direction and roadmap
- Code of conduct enforcement
- Pull request reviews and merges
- Release management
- Security vulnerability handling

## Decision Making

### Technical Decisions

Technical decisions are made by the maintainer based on:

- Project goals and user needs
- Technical merit and best practices
- Community feedback (via issues and discussions)
- Security and stability considerations

### Feature Requests

Feature requests are evaluated based on:

- Alignment with project goals (video optimization for X)
- Implementation complexity
- User demand
- Maintenance burden

### Bug Fixes

Bug fixes are prioritized based on:

- Severity (security, data loss, crash vs. minor issue)
- Number of affected users
- Ease of fix

## Contribution Policy

### Who Can Contribute?

Anyone can contribute! We welcome:

- Bug reports
- Feature requests
- Pull requests
- Documentation improvements
- Testing and feedback

### Contribution Review

All contributions go through:

1. Automated CI checks (if available)
2. Maintainer review
3. Feedback and iteration (if needed)
4. Merge or decline

### Merge Policy

Pull requests are merged when:

- All CI checks pass
- Code follows project style guidelines
- Changes are documented (if needed)
- No outstanding concerns from review

## Release Management

### Versioning

This project follows [Semantic Versioning](https://semver.org/):

- MAJOR version: incompatible API changes
- MINOR version: backwards-compatible functionality additions
- PATCH version: backwards-compatible bug fixes

### Release Process

1. All merged changes accumulate in `main`
2. Maintainer decides when to release
3. Version number updated in `package.json`
4. `CHANGELOG.md` updated with release notes
5. Git tag created for release
6. Binaries built via electron-builder

### Support Policy

- Latest MAJOR version receives active support
- Previous MAJOR version receives critical security fixes only
- Older versions unsupported

## Conflict Resolution

### Code of Conduct Issues

All CoC reports are handled by the maintainer with confidentiality and respect. Appeals go to the maintainer.

### Technical Disagreements

Technical disagreements are resolved by:

- Discussion in issues/PRs
- Citing evidence and best practices
- Maintainer makes final decision

## Community Guidelines

### Communication

- Be respectful and constructive
- Assume good faith
- Focus on what is best for the community
- Show empathy toward other community members

### Expectations

- Follow the Code of Conduct
- Respect project goals and direction
- Accept maintainer's decisions
- Contribute constructively

## Future Governance

If the project grows significantly, governance may evolve to include:

- Additional maintainers
- Technical advisory board
- Formal voting procedures
- Contributor recognition program

Any changes to governance will be announced in advance and documented in this file.

---

For questions about governance, please contact the maintainer: software@jasonpaulmichaels.co
