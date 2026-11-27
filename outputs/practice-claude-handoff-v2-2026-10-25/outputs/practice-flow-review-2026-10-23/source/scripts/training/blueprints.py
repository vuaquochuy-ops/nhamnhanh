"""Eight-question confirmation recipes over the approved learning types.

Slots are representative strata, not new per-type pass requirements. Union slots
rotate their alternatives using the session seed. Canonical uniqueness and the
24-hour exposure window are enforced by the engine. P2 and C8 retain their
published compositions. Other recipes are staging content configuration; timing
transfer from Sprint to this mix remains a reference, not a production policy.
"""
from classify import TYPES

BLUEPRINTS = {}
for skill, types in TYPES.items():
    ids = [t['id'] for t in types]
    if len(ids) <= 8:
        BLUEPRINTS[skill] = [[ids[i % len(ids)]] for i in range(8)]
BLUEPRINTS['P2'] = [
 ['S1.1','S1.2','S1.3','S1.4'], ['S3.1','S3.2','S3.3','S3.4'],
 ['S5.3','S5.4'], ['S2.1','S2.2'], ['S4.1','S4.2'],
 ['S2.4'], ['S4.6'], ['S6.5','S6.6'],
]
BLUEPRINTS['C8'] = [[t] for t in ['A1','B2','A2','B2','B1','B2','A2','B2']]
# Both multipliers, with foundation and carrying in each branch.
BLUEPRINTS['M5'] = [
 ['25-A1'], ['25-A2'], ['25-B1','25-B2'], ['25-B3'],
 ['5-A1'], ['5-B1'], ['5-B2'], ['5-B3'],
]
# Each fraction appears, with both low and carrying multiplication represented.
# Alternatives rotate rather than excluding 3/5 or 4/5 from the harder range.
BLUEPRINTS['P3'] = [
 ['A1'], ['A2'], ['A3'], ['A4'], ['A5'], ['A6'],
 ['A7','A8'], ['A9','A10'],
]
assert len(BLUEPRINTS) == 29
for skill, slots in BLUEPRINTS.items():
    assert len(slots) == 8
    assert all(t in {x['id'] for x in TYPES[skill]} for slot in slots for t in slot)
