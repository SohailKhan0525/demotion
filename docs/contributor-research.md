# How we designed the first contribution

The [contributor guide](../CONTRIBUTING.md) starts with a project name that
contains a space. A contributor can check the result in two text files, trace
it to a template and extend an existing test without rendering a film.

Three studies informed that choice.

- [Steinmacher et al. on joining open source projects](https://ink.library.smu.edu.sg/sis_research/8906/)
  found that a newcomer portal helped students find their way through the contribution
  process, while technical barriers remained. We separate reporting an unclear step
  from setting up a local build.
- [Treude, Gerosa and Steinmacher on first code contributions](https://arxiv.org/abs/2404.18677)
  describe how newcomers use documentation, source code and tests at different stages.
  We link the CLI, template and test from the same example so a contributor can
  follow one value across them.
- [Chinthanet et al. on selecting npm packages](https://arxiv.org/abs/2106.12239)
  found that contributors pay particular attention to build and test instructions.
  We give a focused test command alongside the task and link the full CI workflow
  for contributors preparing a pull request.

These studies describe other projects and participants. We have no evidence yet
that this guide changes Demotion adoption or contributor retention.
