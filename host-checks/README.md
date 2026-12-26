# Can the scenes of #438 run on the test machine?

`check-scenes.mjs` answers that without a model. It runs the 20 tests of the scene driver v3.2, or plays every scene packet once with a stand-in program, or both.

```sh
node check-scenes.mjs both <new folder outside the user profile>
```

A third argument names another folder with packets, such as `scene-packets-tongues/packets`. Without it, the script takes all 44 draft packets.

It downloads nothing, passes no login on and writes only into the new folder. The temporary files of the driver go there too. It ends with `RESULT: PASS` and 0, or with `RESULT: FAIL` and 1. If something stands in the way before the start, such as a folder that exists already, it says so and ends with 2.

`scene-driver.mjs`, `scene-driver.test.mjs` and `scene-stub-agent.mjs` are Tech Table's files, unchanged. The script compares their hashes before it starts them. `rehearse.sh` in `scene-packets/` does the same rehearsal for Linux.
